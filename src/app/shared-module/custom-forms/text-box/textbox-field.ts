import { BaseInputField } from '../base-input-field';

export class TextboxField extends BaseInputField<string> {
  controlType = 'textbox';
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}
