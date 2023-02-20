import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UserService } from 'src/app/_services/user.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-starting-page',
  templateUrl: './starting-page.component.html',
  styleUrls: ['./starting-page.component.scss']
})
export class StartingPageComponent implements OnInit {
  pages: any[];
  startingPage: string;
  loaded = false;

  constructor(private userService: UserService, private dataShare: DataShareService, private service: ApiService,
    private utilService: UtilsService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.startingPage = this.userService.userProfileDetails.starting_page;
    this.service.getLandingPages().subscribe(result => {
      this.pages = result;
      this.pages.sort((a: any, b: any) => a.orderingNumber >= b.orderingNumber ? 1 : -1);
      this.pages.unshift(this.pages.splice(this.pages.findIndex(page => page.url == this.startingPage), 1)[0]);
      this.loaded = true;
      this.cdr.detectChanges();
    });
  }

  setPage(page: string) {
    this.dataShare.setLoaderState({ loading: true });
    this.service.postUserPreference({ section: 'user_preference__starting_page', value: page }).subscribe(() => {
      this.startingPage = page;
      this.userService.userProfileDetails.starting_page = page;
      localStorage.setItem('userProfileDetails', JSON.stringify(this.userService.userProfileDetails));
      this.dataShare.setLoaderState({ loading: false });
      this.utilService.setToast('Starting Page updated successfully.');
    });
  }
}
