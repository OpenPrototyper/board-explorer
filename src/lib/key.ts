import type { BusKind, Category, TagId, WarningLevel } from '../schema/board';

export const KEY: { id: Exclude<Category, 'control' | 'nc'>; label: string; color: string; ink: string; meaning: string }[] = [
  { id: 'power', label: 'Power', color: '#AA3A38', ink: '#FFFFFF', meaning: 'Feeds the board, or feeds your parts from the board.' },
  { id: 'ground', label: 'Ground', color: '#8A96AB', ink: '#0B1322', meaning: 'The return path. Every circuit you build needs one.' },
  { id: 'digital', label: 'Digital', color: '#5E9F6D', ink: '#0B1322', meaning: 'On or off. Read a button, switch an LED.' },
  { id: 'analog', label: 'Analog in', color: '#ED6300', ink: '#0B1322', meaning: 'Reads a voltage, like a knob or a light sensor.' },
  { id: 'bus', label: 'Bus', color: '#0956C8', ink: '#FFFFFF', meaning: 'Wires that carry data to other chips. The label says which one, such as I2C, SPI or Serial.' },
];

export const WARNINGS: { id: WarningLevel; label: string; meaning: string }[] = [
  { id: 'careful', label: 'Careful', meaning: 'A yellow ring. The pin works, but it has a job at power-up or a limit. Read its note first.' },
  { id: 'do-not-use', label: 'Do not use', meaning: 'A dashed outline. Already taken by something on the board.' },
];

export const TAG_LABEL: Record<TagId, string> = {
  'analog-in': 'Analog in',
  touch: 'Touch',
  dac: 'DAC',
  'input-only': 'Input only',
  pwm: 'PWM',
  interrupt: 'Interrupt',
  '5v-tolerant': '5 V tolerant',
};

export const BUS_LABEL: Record<BusKind, string> = {
  i2c: 'I2C', spi: 'SPI', serial: 'Serial', can: 'CAN', i2s: 'I2S', usb: 'USB', debug: 'Debug',
};

export function categoryLabel(c: Category): string {
  if (c === 'nc') return 'Not connected';
  return c === 'control' ? 'Control' : KEY.find((k) => k.id === c)!.label;
}
