import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'bulk-create-update-entity',
  templateUrl: './bulk-create-update-entity.component.html'
})
export class BulkCreateUpdateEntityComponent implements OnChanges{
  @Input() selectedRows: any;
  @Input() metaConfig: any;
  buttonText: string = 'Create UD Goals';

  ngOnChanges(changes: SimpleChanges) {
    if(changes?.metaConfig?.currentValue) {
        console.log(this.selectedRows)
    }
  }

  openBulkCreateUpdateModal() {
    console.log(this.selectedRows)
    // this.mixpanelService.dataTableActions('Bulk Edit');
    // this.formUtilService.setCreateEntityForm({ type: 'bulkEditModal', ...this.bulkEditConfig }, true, {}, { selectedRows: this.selectedRows, bulkEditConfig: this.bulkEditConfig });
  }
}
