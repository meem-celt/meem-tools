import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormUtilService } from 'src/app/_services/form-util.service';

@Component({
  selector: 'bulk-create-update-entity',
  templateUrl: './bulk-create-update-entity.component.html'
})
export class BulkCreateUpdateEntityComponent implements OnChanges{
  @Input() selectedRows: any;
  @Input() metaConfig: any;
  buttonText: string = 'Create UD Goals';
  
  constructor(private formUtilService: FormUtilService) {

  }

  ngOnChanges(changes: SimpleChanges) {
    if(changes?.metaConfig?.currentValue) {
        console.log(this.selectedRows)
    }
  }

  openBulkCreateUpdateModal() {
    console.log(this.selectedRows)
    // this.modalService.show(WizardComponent, {
    //   id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
    //   ignoreBackdropClick: true, keyboard: false, initialState: { name: event.option.name, externalData: resolvedData }
    // });
    // this.mixpanelService.dataTableActions('Bulk Edit');
    //    async setCreateEntityForm(config: any, checkDisabled: boolean, editData: any, extraOptions: any) {
      let externalData = {"entity_identifier":3918,"lead":701,"lineItem":{"name":"3918_SEARCH_PLA_CPC","quantity":20000,"endDateTime":"2023-08-31T23:59:59.1693526399Z","startDateTime":"2023-08-31T00:00:00.1693440000Z","meta_data":{"page":"SEARCH","property":"PLA"}}}
     this.formUtilService.setCreateEntityForm({ type: 'bulkCreateFromDatatableWizard' }, true, {}, { name: 'Execution Planner - UD Goals', externalData: externalData});
  }
}
