"""
Dynamic QR Code Generation Service
Flask API - runs on port 5001

Endpoints:
  GET  /health           → health check
  POST /generate         → generate QR as base64 PNG
  POST /generate/svg     → generate QR as SVG string
"""

import io
import os
import base64
import qrcode
import qrcode.image.svg
from qrcode.image.styledpil import StyledPilImage
from qrcode.image.styles.moduledrawers.pil import RoundedModuleDrawer, SquareModuleDrawer
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from PIL import Image

app = Flask(__name__)

# Read allowed origins from env var (comma-separated) — falls back to localhost for dev
_raw_origins = os.environ.get("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
_allowed_origins = [o.strip() for o in _raw_origins.split(",") if o.strip()]
CORS(app, origins=_allowed_origins)


def hex_to_rgb(hex_color: str) -> tuple:
    """Convert hex color (#RRGGBB) to (R, G, B) tuple."""
    hex_color = hex_color.lstrip("#")
    if len(hex_color) == 3:
        hex_color = "".join(c * 2 for c in hex_color)
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))


@app.get("/health")
def health():
    return jsonify({"status": "ok", "service": "QR Generation Service"})


@app.post("/generate")
def generate_png():
    """
    Generate a QR code PNG image.

    Request JSON:
    {
        "url": "https://yourdomain.com/r/abc123",  (required)
        "fg_color": "#000000",                      (optional, default black)
        "bg_color": "#FFFFFF",                      (optional, default white)
        "size": 300,                                (optional, pixel size, default 300)
        "rounded": true,                            (optional, rounded dots)
        "logo_base64": "data:image/png;base64,...", (optional, logo to embed)
        "error_correction": "H"                     (optional, L/M/Q/H, default H)
    }

    Returns:
    {
        "image": "data:image/png;base64,..."
    }
    """
    data = request.get_json(silent=True)
    if not data or not data.get("url"):
        return jsonify({"error": "Missing 'url' in request body"}), 400

    url = data["url"]
    fg_color = data.get("fg_color", "#000000")
    bg_color = data.get("bg_color", "#FFFFFF")
    size = int(data.get("size", 300))
    rounded = bool(data.get("rounded", True))
    logo_b64 = data.get("logo_base64", None)
    ec_map = {"L": qrcode.constants.ERROR_CORRECT_L,
              "M": qrcode.constants.ERROR_CORRECT_M,
              "Q": qrcode.constants.ERROR_CORRECT_Q,
              "H": qrcode.constants.ERROR_CORRECT_H}
    error_correction = ec_map.get(data.get("error_correction", "H"), qrcode.constants.ERROR_CORRECT_H)

    try:
        fg_rgb = hex_to_rgb(fg_color)
        bg_rgb = hex_to_rgb(bg_color)
    except (ValueError, TypeError):
        fg_rgb = (0, 0, 0)
        bg_rgb = (255, 255, 255)

    # Choose module drawer
    drawer = RoundedModuleDrawer() if rounded else SquareModuleDrawer()

    # Generate QR
    qr = qrcode.QRCode(
        version=None,
        error_correction=error_correction,
        box_size=10,
        border=4,
    )
    qr.add_data(url)
    qr.make(fit=True)

    img = qr.make_image(
        image_factory=StyledPilImage,
        module_drawer=drawer,
        fill_color=fg_rgb,
        back_color=bg_rgb,
    )

    # Resize to requested size
    pil_img = img.get_image().convert("RGBA")
    pil_img = pil_img.resize((size, size), Image.LANCZOS)

    # Embed logo if provided
    if logo_b64:
        try:
            # Strip data URI header if present
            if "," in logo_b64:
                logo_b64 = logo_b64.split(",", 1)[1]
            logo_data = base64.b64decode(logo_b64)
            logo = Image.open(io.BytesIO(logo_data)).convert("RGBA")

            # Logo should be ~25% of QR size
            logo_size = size // 4
            logo = logo.resize((logo_size, logo_size), Image.LANCZOS)

            # Position logo in center
            pos_x = (size - logo_size) // 2
            pos_y = (size - logo_size) // 2

            # White background padding around logo
            padding = 8
            pad_layer = Image.new("RGBA", (logo_size + padding * 2, logo_size + padding * 2), (255, 255, 255, 255))
            pil_img.paste(pad_layer, (pos_x - padding, pos_y - padding), pad_layer)
            pil_img.paste(logo, (pos_x, pos_y), logo)
        except Exception as e:
            app.logger.warning(f"Logo embedding failed: {e}")

    # Convert to base64 PNG
    buf = io.BytesIO()
    pil_img.save(buf, format="PNG", optimize=True)
    buf.seek(0)
    b64 = base64.b64encode(buf.read()).decode("utf-8")

    return jsonify({"image": f"data:image/png;base64,{b64}"})


@app.post("/generate/svg")
def generate_svg():
    """
    Generate a QR code as SVG.

    Request JSON: same as /generate but no logo support.

    Returns:
    {
        "svg": "<svg>...</svg>"
    }
    """
    data = request.get_json(silent=True)
    if not data or not data.get("url"):
        return jsonify({"error": "Missing 'url' in request body"}), 400

    url = data["url"]
    fg_color = data.get("fg_color", "#000000")
    bg_color = data.get("bg_color", "#FFFFFF")

    factory = qrcode.image.svg.SvgPathImage
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=10,
        border=4,
        image_factory=factory,
    )
    qr.add_data(url)
    qr.make(fit=True)
    img = qr.make_image(fill_color=fg_color, back_color=bg_color)

    buf = io.BytesIO()
    img.save(buf)
    buf.seek(0)
    svg_str = buf.read().decode("utf-8")

    return jsonify({"svg": svg_str})


@app.post("/download/png")
def download_png():
    """Same as /generate but returns raw PNG file for download."""
    data = request.get_json(silent=True)
    if not data or not data.get("url"):
        return jsonify({"error": "Missing 'url'"}), 400

    # Reuse generate logic by calling the function directly
    # We'll just inline it here for cleanliness
    url = data["url"]
    fg_color = data.get("fg_color", "#000000")
    bg_color = data.get("bg_color", "#FFFFFF")
    size = int(data.get("size", 600))
    rounded = bool(data.get("rounded", True))

    try:
        fg_rgb = hex_to_rgb(fg_color)
        bg_rgb = hex_to_rgb(bg_color)
    except Exception:
        fg_rgb = (0, 0, 0)
        bg_rgb = (255, 255, 255)

    drawer = RoundedModuleDrawer() if rounded else SquareModuleDrawer()

    qr = qrcode.QRCode(version=None, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=10, border=4)
    qr.add_data(url)
    qr.make(fit=True)
    img = qr.make_image(image_factory=StyledPilImage, module_drawer=drawer, fill_color=fg_rgb, back_color=bg_rgb)
    pil_img = img.get_image().convert("RGBA").resize((size, size), Image.LANCZOS)

    buf = io.BytesIO()
    pil_img.save(buf, format="PNG")
    buf.seek(0)
    return send_file(buf, mimetype="image/png", as_attachment=True, download_name="qrcode.png")


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    print(f"🐍 QR Service running at http://localhost:{port}")
    app.run(host="0.0.0.0", port=port, debug=False)
