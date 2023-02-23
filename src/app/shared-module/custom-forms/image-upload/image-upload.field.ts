import { InputFieldConfig } from '../../../_config/input-field.config';
import { BaseInputField } from '../base-input.field';

export class ImageUploadField extends BaseInputField<string> {
  controlType = InputFieldConfig.imageUpload;
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}