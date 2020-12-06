import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-create-button',
  templateUrl: './create-button.component.html',
  styleUrls: ['./create-button.component.scss']
})
export class CreateButtonComponent {

  constructor(private dataShare: DataShareService,
    private router: Router) { }

  toggle() {
    // this.addToggle = !this.addToggle;
    this.dataShare.toggleAddState({ 'isOpened': true, 'activeURL': this.router.url });
  }

}
