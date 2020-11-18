import { Component, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-rate-matrix-modal',
  templateUrl: './rate-matrix-modal.component.html',
  styleUrls: ['./rate-matrix-modal.component.scss']
})
export class RateMatrixModalComponent  {
  modalRef: BsModalRef;
  loading: boolean = false;

  @Input() result: any;
  @ViewChild('rateMatrixModal', { static: true }) rateMatrixModal;
  constructor(
    private service: ApiService,
    private modalService: BsModalService
  ) { }

  closeModal() {
    this.modalService.hide(25);
  }


  ngOnChanges(changes) {
    if (changes && changes.result) {
      this.result = changes.result.currentValue;
      this.loading = false;
    }
  }

  openModal() {
    this.loading = true;
    this.modalRef = this.modalService.show(this.rateMatrixModal, { id: 25, class: 'modal-dialog-centered modal-lg' });
  }

}
