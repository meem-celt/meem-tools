import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { Utility } from 'src/app/_helper/utils';
import { FormUtilService } from 'src/app/_services/form-util.service';

@Component({
  selector: 'bulk-create-update-entity',
  templateUrl: './bulk-create-update-entity.component.html'
})
export class BulkCreateUpdateEntityComponent implements OnInit {
  @Input() selectedRows: any;
  @Input() metaConfig: any;
  buttonText: string;
  Utility = Utility;

  constructor(private formUtilService: FormUtilService) {

  }

  ngOnInit() {
    this.buttonText = this.metaConfig.buttonText ?? 'Submit';
  }

  getExternalData() {
    let externalData = {};
    externalData = {...this.selectedRows[0]};
    let Utility = this.Utility;
    const metaConfig = this.metaConfig;
    metaConfig?.['getExternalData']?.eval ? eval(metaConfig['getExternalData'].eval) : '';
    return externalData;
  }

  openBulkCreateUpdateModal() {
    if (this.metaConfig && this.selectedRows.length) {
      let externalData = this.getExternalData();
      this.formUtilService.setCreateEntityForm({ type: this.metaConfig.type }, true, {}, { name: this.metaConfig.name, externalData: externalData });
    }
  }
}
