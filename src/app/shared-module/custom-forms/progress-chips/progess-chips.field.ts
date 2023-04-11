import { BaseInputField } from '../base-input.field';

export class ProgressChipsField extends BaseInputField<string> {
  controlType = 'progressChips';
  // type: string;
  options: {key: string, value: string}[] = [];

  constructor(options: {} = {}) {
    super(options);
    this.options = options['options'] || [];
    // this.type = options['type'] || '';
  }
}
