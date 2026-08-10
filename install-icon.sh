#!/bin/bash
# Ah Codes - Icon & Desktop Shortcut Installer
# This script installs the Ah Codes icon to your system

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ICON_DIR="$SCRIPT_DIR/icons"
DESKTOP_FILE="$SCRIPT_DIR/ah-codes.desktop"

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}"
echo "╔══════════════════════════════════════════╗"
echo "║        Ah Codes Icon Installer           ║"
echo "╚══════════════════════════════════════════╝"
echo -e "${NC}"

# Check if running on Linux
if [[ "$OSTYPE" != "linux-gnu"* ]]; then
    echo -e "${YELLOW}Note: Icon installation is for Linux only.${NC}"
    echo "Windows users can use start.bat directly"
    exit 0
fi

# Install icon to system icon theme
echo -e "${BLUE}Installing icons...${NC}"

# User icon directory
USER_ICON_DIR="$HOME/.local/share/icons/hicolor"
mkdir -p "$USER_ICON_DIR"

# Copy icons in proper sizes for GTK
for size in 16 24 32 48 64 96 128 256 512; do
    size_dir="$USER_ICON_DIR/${size}x${size}/apps"
    mkdir -p "$size_dir"
    cp "$ICON_DIR/icon-${size}x${size}.png" "$size_dir/ah-codes.png"
    echo "  ✓ Installed ${size}x${size} icon"
done

# Also install scalable SVG
SCALABLE_DIR="$USER_ICON_DIR/scalable/apps"
mkdir -p "$SCALABLE_DIR"
cp "$ICON_DIR/logo.svg" "$SCALABLE_DIR/ah-codes.svg"
echo "  ✓ Installed scalable SVG icon"

# Update icon cache
echo -e "\n${BLUE}Updating icon cache...${NC}"
if command -v gtk-update-icon-cache &> /dev/null; then
    gtk-update-icon-cache -f "$USER_ICON_DIR" 2>/dev/null || true
    echo "  ✓ Icon cache updated"
fi

# Install desktop entry
echo -e "\n${BLUE}Installing desktop shortcut...${NC}"
APPS_DIR="$HOME/.local/share/applications"
mkdir -p "$APPS_DIR"

# Update desktop file with correct paths
cat > "$APPS_DIR/ah-codes.desktop" << EOF
[Desktop Entry]
Version=1.0
Type=Application
Name=Ah Codes
Comment=Free AI-Powered Coding Assistant
Exec=bash -c 'cd "$SCRIPT_DIR" && ./start.sh'
Icon=ah-codes
Terminal=false
Categories=Development;IDE;
Keywords=code;ai;editor;development;ah codes;
StartupNotify=true
StartupWMClass=Ah Codes
Path=$SCRIPT_DIR
EOF

# Make desktop entry executable
chmod +x "$APPS_DIR/ah-codes.desktop"
echo "  ✓ Desktop entry installed"

# Copy to Desktop if it exists
if [ -d "$HOME/Desktop" ]; then
    cp "$APPS_DIR/ah-codes.desktop" "$HOME/Desktop/"
    chmod +x "$HOME/Desktop/ah-codes.desktop"
    echo "  ✓ Desktop shortcut created"
fi

# Update desktop database
if command -v update-desktop-database &> /dev/null; then
    update-desktop-database "$APPS_DIR" 2>/dev/null || true
fi

echo ""
echo -e "${GREEN}══════════════════════════════════════════${NC}"
echo -e "${GREEN}  Ah Codes installed successfully!         ${NC}"
echo -e "${GREEN}══════════════════════════════════════════${NC}"
echo ""
echo "You can now launch Ah Codes from:"
echo "  • Applications menu (search 'Ah Codes')"
echo "  • Desktop shortcut"
echo "  • Taskbar (pin from applications)"
echo ""
echo -e "${YELLOW}To add to taskbar:${NC}"
echo "  1. Open Ah Codes from applications menu"
echo "  2. Right-click the icon in taskbar"
echo "  3. Select 'Pin to Taskbar' or 'Add to Favorites'"
echo ""
