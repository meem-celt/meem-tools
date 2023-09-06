import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { id } from '@swimlane/ngx-datatable';
import { Utility } from 'src/app/_helper/utils';
import { FormUtilService } from 'src/app/_services/form-util.service';

@Component({
  selector: 'bulk-create-update-entity',
  templateUrl: './bulk-create-update-entity.component.html'
})
export class BulkCreateUpdateEntityComponent implements OnChanges {
  @Input() selectedRows: any;
  @Input() metaConfig: any;
  buttonText: string;

  constructor(private formUtilService: FormUtilService) {

  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes?.metaConfig?.currentValue) {
      this.buttonText = this.metaConfig.buttonText ?? '';
    }
  }

  getExternalData() {
    let externalData = this.selectedRows[0];
    if (this.metaConfig?.primaryField && externalData.hasOwnProperty(this.metaConfig.primaryField)) {
      externalData[this.metaConfig.primaryField] = this.selectedRows.map(el => el[this.metaConfig.primaryField]);
    }
    externalData = Utility.renameKeyWithNewName(this.metaConfig.keyMapping, externalData);
    return externalData;
  }

  openBulkCreateUpdateModal() {
    if (this.metaConfig && this.selectedRows.length) {
      let externalData = this.getExternalData();
      this.formUtilService.setCreateEntityForm({ type: this.metaConfig.type }, true, {}, { name: this.metaConfig.name, externalData: externalData });
    }
  }
}
