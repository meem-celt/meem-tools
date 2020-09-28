import { Component, HostListener } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BasicComponent } from './search-module/basic/basic.component';
import { DataShareService } from './_services/dataShare.service';
import { MessagingService } from './_services/messaging.service';
import { BreadcrumbService } from './_services/breadcrumb.service';
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'voiro-frontend';
  loaded: boolean = false;
  isLoginPage: boolean;
  message;


  constructor(private router: Router,
    private modalService: BsModalService,
    private dataShare: DataShareService,
    private messagingService: MessagingService,
    private breadcrumbService: BreadcrumbService) {
    this.router.events.forEach((event:any) => {
      if (event instanceof NavigationEnd) {
        if (event.id === 1 && event.url === event.urlAfterRedirects) {
          let crumbs = JSON.parse(localStorage.getItem('breadcrumbs'));
          this.breadcrumbService.setArray(crumbs);
        }
        if(event['url'] === '/') {
          this.router.navigateByUrl('core');
        }
        if (event['url'].includes('/login') || event['urlAfterRedirects'].includes('/login')) {
          this.isLoginPage = true;
        } else {
          this.isLoginPage = false;
          this.callFCMService();
        }
        if (event.url.includes('/dashboard')) {
          document.getElementsByTagName('body')[0].style.removeProperty('background-image');
          document.getElementsByTagName('body')[0].style.backgroundColor = '#1a1c2a';
        } else {
          document.getElementsByTagName('body')[0].style.backgroundImage = 'radial-gradient(circle at 100% 100%,#2b2e43,#181a27)';
        }
        if (event.url.includes('/settings')) {
          document.getElementsByTagName('body')[0].style.removeProperty('background-image');
          document.getElementsByTagName('body')[0].style.background = 'linear-gradient(180deg, #1a1c2a 40%, #dfdfe6 40%)';
        } else {
          document.getElementsByTagName('body')[0].style.backgroundImage = 'radial-gradient(circle at 100% 100%,#2b2e43,#181a27)';
        }
        setTimeout(() => {
          this.loaded = true;
        }, 200);
      }
    });
    this.dataShare.getToggleGlobalSearch().subscribe(result => {
      if (!result) {
        this.modalService.hide(1);
      }
    });
  }

  callFCMService() {
    this.messagingService.requestPermission();
    this.messagingService.receiveMessage();
    this.message = this.messagingService.currentMessage;
  }


  @HostListener('window:keydown', ['$event'])
  onKeyPress(event: KeyboardEvent) {
    if ((event.ctrlKey || event.metaKey) && event.keyCode == 83 && (event.shiftKey)) {
      this.modalService.show(BasicComponent, { class: 'search-modal rounded' });
    }
  }

}