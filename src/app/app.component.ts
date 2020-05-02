import { Component, HostListener } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BasicComponent } from './search-module/basic/basic.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'voiro-frontend';
  loaded: boolean = false;
  isLoginPage: boolean;


  constructor(private router: Router,
    private modalService: BsModalService) {
    this.router.events.forEach((event:any) => {
      if (event instanceof NavigationEnd) {
        if(event['url'] === '/') {
          this.router.navigateByUrl('core/leadSummary');
        }
        if (event['url'].includes('/login') || event['urlAfterRedirects'].includes('/login')) {
          this.isLoginPage = true;
        } else {
          this.isLoginPage = false;
        }
        setTimeout(() => {
          this.loaded = true;
        }, 200);
      }
    });
  }


  @HostListener('window:keydown',['$event'])
  onKeyPress(event: KeyboardEvent) {
    if((event.ctrlKey || event.metaKey) && event.keyCode == 83 && (event.shiftKey)) {
      this.modalService.show(BasicComponent, { class: 'modal-lg modal-dialog-centered rounded'});
    }
  }

}