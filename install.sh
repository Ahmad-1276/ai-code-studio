#!/bin/bash
# Install AI Code Studio desktop shortcut
# Run this to add a clickable icon to your applications menu

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DESKTOP_FILE="$SCRIPT_DIR/ai-code-studio.desktop"

# Update the path in the desktop file
sed -i "s|Path=.*|Path=$SCRIPT_DIR|" "$DESKTOP_FILE"
sed -i "s|Exec=.*|Exec=bash -c 'cd \"$SCRIPT_DIR\" && ./start.sh'|" "$DESKTOP_FILE"

# Make desktop entry trusted
chmod +x "$DESKTOP_FILE"

# Copy to applications directory
if [ -d "$HOME/.local/share/applications" ]; then
    cp "$DESKTOP_FILE" "$HOME/.local/share/applications/"
    echo "Desktop shortcut installed to applications menu!"
    echo "You can now search for 'AI Code Studio' in your applications."
else
    echo "Could not find applications directory."
    echo "You can manually copy ai-code-studio.desktop to ~/.local/share/applications/"
fi

# Also create a shortcut on the Desktop
if [ -d "$HOME/Desktop" ]; then
    cp "$DESKTOP_FILE" "$HOME/Desktop/"
    chmod +x "$HOME/Desktop/ai-code-studio.desktop"
    echo "Desktop shortcut also placed on your Desktop!"
fi

echo ""
echo "Done! You can now launch AI Code Studio from:"
echo "  - Applications menu (search 'AI Code Studio')"
echo "  - Desktop icon"
echo "  - Or run ./start.sh from the project directory"
