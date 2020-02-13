import { Component, OnInit, HostListener } from '@angular/core';
import { DataShareService } from '../_services/dataShare.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-top-header',
  templateUrl: './top-header.component.html',
  styleUrls: ['./top-header.component.scss']
})
export class TopHeaderComponent implements OnInit {
  sticky = false;
  date = new Date();
  dateString = this.date.getFullYear() + "-" + (this.date.getMonth() + 1) + '-' + this.date.getDate();
  addToggle = false;
  editPencil = false;

  constructor(private dataShare: DataShareService, private router: Router) { }

  ngOnInit() {
    this.dataShare.getToggleEditPencilTopHeaderState().subscribe(result => {
      this.editPencil = result;
    });
  }

  @HostListener("window:scroll", [])
  onWindowScroll() {

    const number = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    if (number > 50) {
      this.sticky = true;
    } else {
      this.sticky = false;
    }

  }

  toggle() {
    // this.addToggle = !this.addToggle;
    this.dataShare.toggleAddState({'isOpened': true, 'activeURL': this.router.url});
  }
  toggleEdit() {
    this.dataShare.toggleEditPaneState({'isOpened': true, 'activeURL': this.router.url});
  }

}
