import { Component, ViewChild, Input, ChangeDetectorRef, OnChanges, SimpleChanges } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-rate-matrix-modal',
  templateUrl: './rate-matrix-modal.component.html',
  styleUrls: ['./rate-matrix-modal.component.scss']
})
export class RateMatrixModalComponent implements OnChanges {
  @ViewChild('rateMatrixModal', { static: true }) rateMatrixModal: any;
  @Input() result: any;
  @Input() value: number;
  modalRef: BsModalRef;

  constructor(
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private cdr: ChangeDetectorRef
  ) { }
  
  ngOnChanges(changes: SimpleChanges): void {
    if (changes && changes.result) {
      this.result = changes.result.currentValue;
      this.setDefaultRateCard();
    }
    if (changes && changes.value) {
      this.value = changes.value.currentValue;
    }
  }

  setDefaultRateCard() {
    if (this.value && this.result) {
      Object.keys(this.result['rateCards']).forEach(dimension => {
        Object.keys(this.result['rateCards'][dimension]).forEach(rateCard => {
          if (this.value === this.result['rateCards'][dimension][rateCard]['id']) {
            let obj = {...this.result, rateCard: this.result['rateCards'][dimension][rateCard]}
            this.dataShare.setRateCardJourney(obj);
          }
        })
      })
    }
  }

  setRateCard(rateCard: any) {
    let obj = {...this.result, rateCard}
    this.dataShare.setRateCardJourney(obj);
    this.closeModal();
  }

  openModal() {
    this.modalRef = this.modalService.show(this.rateMatrixModal, { id: 25, class: 'modal-rate modal-dialog-centered modal-fit-content', backdrop: 'static', keyboard: false });
    document.getElementsByClassName('modal-rate')[0].parentElement.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
    this.cdr.detectChanges();
  }

  closeModal() {
    this.modalService.hide(25);
  }
}
