import { Component, Input } from '@angular/core';
import { FormUtilService } from 'src/app/_services/form-util.service';

@Component({
  selector: 'bulk-edit-btn',
  templateUrl: './bulk-edit-btn.component.html',
})
export class BulkEditBtnComponent {
  @Input() selectedRows: any[] = [];
  @Input() bulkEditConfig: any = {};

  constructor(private formUtilService: FormUtilService) { }

  openBulkEditModal() {
    this.formUtilService.setCreateEntityForm({ type: 'bulkEditModal', ...this.bulkEditConfig }, true, {}, { selectedRows: this.selectedRows, bulkEditConfig: this.bulkEditConfig });
  }
}
