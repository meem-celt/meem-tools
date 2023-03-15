import { BaseInputField } from '../base-input.field';

export class StatusIcon extends BaseInputField<string> {
  controlType = 'statusIcon';
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}
