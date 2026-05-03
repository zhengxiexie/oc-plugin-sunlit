# oc-plugin-sunlit

A sunlight streaming effect plugin for OpenCode TUI, inspired by [sunlit](https://github.com/jackyzha0/sunlit).

## Features

- ☀️ **Day/Night Cycle**: Smooth transitions between day, sunset, night, and sunrise
- 🌿 **Leaf Animation**: Subtle leaf billowing effect
- 🏠 **Blinds Effect**: Light streaming through window blinds
- 🎨 **Configurable**: Adjustable intensity, angle, and animation speed
- ⌨️ **Keyboard Shortcuts**: Toggle modes with `Ctrl+Shift+S`

## Installation

```bash
opencode plugin oc-plugin-sunlit
```

Or install manually:

```bash
npm install -g oc-plugin-sunlit
```

Then add to your `~/.config/opencode/opencode.json`:

```json
{
  "plugin": [
    "oc-plugin-sunlit"
  ]
}
```

## Configuration

Edit `~/.config/opencode/tui.json`:

```json
{
  "plugin": [
    [
      "oc-plugin-sunlit",
      {
        "enabled": true,
        "time": "day",
        "intensity": 0.15,
        "angle": 25,
        "speed": 0.003
      }
    ]
  ]
}
```

### Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `enabled` | boolean | `true` | Enable/disable the plugin |
| `time` | string | `"day"` | Time of day: `day`, `sunset`, `night`, `sunrise` |
| `intensity` | number | `0.15` | Light intensity (0-1) |
| `angle` | number | `25` | Light angle in degrees (0-90) |
| `speed` | number | `0.003` | Animation speed (0-0.01) |

## Usage

- **Toggle Day/Night**: Press `Ctrl+Shift+S` to cycle through day/sunset/night/sunrise
- **Open Settings**: Type `/sunlit-settings` to adjust parameters

## Visual Effects

The plugin creates:

1. **Blinds Effect**: Horizontal and vertical bars simulating window blinds
2. **Light Streaming**: Animated light patterns through the blinds
3. **Glow Effects**: Subtle light glow on text and backgrounds
4. **Color Transitions**: Smooth transitions between different times of day

## Credits

- Inspired by [sunlit](https://github.com/jackyzha0/sunlit) by jackyzha0
- Built for [OpenCode](https://opencode.ai)

## License

MIT
