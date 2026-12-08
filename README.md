# Complex Climate Card
A custom card for [Home Assistant](https://www.home-assistant.io/) to control multiple complex climate devices such as mini-split heat pumps.

## How to Install
1. Open the "Marketplace" from Home Assistant Settings.
2. Choose the "Add from link" option in the top right and add "https://github.com/colino17/complex-climate-card"
3. Install the newly added card in the same manner as any other Marketplace item.

## How to Configure
All settings can be configured via the UI, or via YAML. An example of the latter is below:

```yaml
type: custom:complex-climate-card
# TITLE IS OPTIONAL
title: Climate
# CHOOSE EITHER "bright" (DEFAULT) OR "soft" THEMING FOR PILLS
pill_style: bright
# PROVIDE CLIMATE ENTITIES
entities:
  - entity: climate.downstairs
    name: Downstairs
  - entity: climate.upstairs
    name: Living Room
    # HVAC MODES TO DISPLAY (DEFAULTS TO ALL)
    hvac_modes: [off, heat, cool, dry]
    # HIDE OR SHOW FAN MODES (DEFAULTS TO TRUE)
    show_fan: false
```

## Screenshots
<img width="548" height="427" alt="Screenshot_2026-12-08_16-10-30" src="https://github.com/user-attachments/assets/8a740a08-b38f-465f-ad09-1f86f8c9ef34" />

## Disclosure
Claude was heavily used to assist the development of the subject code.
