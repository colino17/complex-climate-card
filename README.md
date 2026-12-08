# Simple Climate Card
A custom card for [Home Assistant](https://www.home-assistant.io/) to control multiple complex climate devices such as mini-split heat pumps.

## How to Install
1. Open the "Marketplace" from Home Assistant Settings.
2. Choose the "Add from link" option in the top right and add "https://github.com/colino17/complex-climate-card"
3. Install the newly added card in the same manner as any other Marketplace item.

## How to Configure
All settings can be configured via the UI, or via YAML. An example of the latter is below:

```yaml
type: custom:simple-climate-card
# TITLE IS OPTIONAL
title: Climate
# CHOOSE EITHER "bright" (DEFAULT) OR "soft" THEMING FOR PILLS
pill_style: bright
# PROVIDE SIMPLE CLIMATE ENTITIES OR FANS
entities:
  - entity: climate.master_bathroom_heat
    name: Master Bathroom
  - entity: climate.spare_bedroom_heat
    name: Spare Bedroom
  - entity: climate.master_bedroom_heat
    name: Master Bedroom
  - entity: fan.master_bedroom
    name: Master Bedroom Fan
```

## Screenshots



## Disclosure
Claude was heavily used to assist the development of the subject code.
