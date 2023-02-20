import { Component, Input, OnInit } from '@angular/core';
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
  @Input() pages: any[];
  startingPage: string;

  constructor(private userService: UserService, private dataShare: DataShareService, private service: ApiService,
    private utilService: UtilsService) { }

  ngOnInit(): void {
    this.startingPage = this.userService.userProfileDetails.starting_page;
    this.pages.unshift(this.pages.splice(this.pages.findIndex(page => page.url == this.startingPage), 1)[0]);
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
