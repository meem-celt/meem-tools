import { BaseInputField } from '../base-input.field';

export class UploadButtonField extends BaseInputField<string> {
  controlType = 'uploadButton';
  options: {key: string, value: string}[] = [];

  constructor(options: {} = {}) {
    super(options);
    this.options = options['options'] || [];
  }
}