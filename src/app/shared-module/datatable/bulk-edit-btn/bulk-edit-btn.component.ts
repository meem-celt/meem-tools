import { Component, Input } from '@angular/core';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'bulk-edit-btn',
  templateUrl: './bulk-edit-btn.component.html',
})
export class BulkEditBtnComponent {
  @Input() selectedRows: any[] = [];
  @Input() bulkEditConfig: any = {};

  constructor(private formUtilService: FormUtilService, private mixpanelService: MixpanelService) { }

  openBulkEditModal() {
    this.mixpanelService.dataTableActions('Bulk Edit');
    this.formUtilService.setCreateEntityForm({ type: 'bulkEditModal', ...this.bulkEditConfig }, true, {}, { selectedRows: this.selectedRows, bulkEditConfig: this.bulkEditConfig });
  }
}
