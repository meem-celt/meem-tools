import { Component, OnInit, ViewChild } from '@angular/core';
import { ChangeImageModalComponent } from '../change-image-modal/change-image-modal.component';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
  host: {
    class:'row col mx-0 flex-column align-content-center'
  }
})
export class SettingsComponent implements OnInit {
  @ViewChild('changeImageModal', {static: false}) changeImageModal: ChangeImageModalComponent;
  title = 'Settings';

  constructor() { }

  ngOnInit(): void {
  }

  openChangeModal() {
    this.changeImageModal.openModal();
  }

}
