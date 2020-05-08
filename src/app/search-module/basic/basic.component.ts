import { Component, OnInit, AfterViewInit, ViewChild, ElementRef, HostListener } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { HttpErrorResponse } from '@angular/common/http';
import { SearchConfig } from '../_config/search.config';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-basic',
  templateUrl: './basic.component.html',
  styleUrls: ['./basic.component.scss']
})
export class BasicComponent implements AfterViewInit {
  @ViewChild('inputSearchField', { static: true }) inputSearchField: ElementRef;
  searchInput = new FormControl();
  toggle = false;
  timeout: any = null;
  searchModels = [];

  nextUrl = 0;

  // advanced
  showDropDown = false;
  activeModel: {};
  activeFilter: Array<string> = [];
  avaiableFilters: any;
  searchUrl: string;
  advancedSearchResult: Array<any> = new Array<any>();
  advancedResultCount: number;

  //basic
  basicSearchHistory: Array<any> = new Array<any>();
  modelSearchResult = {};

  constructor(private api: ApiService,
    private router: Router,
    private dataShare: DataShareService) {
      this.getActiveSearchModels();
  }

  ngAfterViewInit() {
    setTimeout(() => this.inputSearchField.nativeElement.focus());
    this.onKeySearch();
  }

  onKeySearch(event: any = null) {
    clearTimeout(this.timeout);
    var $this = this;
    this.timeout = setTimeout(function () {
        $this.toggleView();
    }, 500);
  }

  @HostListener('scroll')
  scrollHandlerBasic() {
    this.scroller('basicResult');
  }

  @HostListener('scroll')
  scrollHandlerAdvance() {
    this.scroller('advancedResult');
  }

  scroller(id) {
    let obj = document.getElementById(id);
    let objScrollHeight = Math.round((obj.scrollTop) * 100) / 100;
    if ((objScrollHeight) === (obj.scrollHeight - obj.offsetHeight) && this.nextUrl) {
      if(this.toggle) {
        this.search({'start': this.nextUrl});
      } else {
        this.getSearchHistory(this.nextUrl);
      }
    }
  }

  getActiveSearchModels() {
    this.api.getActiveSearchModel().subscribe(results => {
      results.forEach(result => {
        const t = {
          name: result['name'],
          url: result['url'] + '?length=4&fields=id,name&search=',
          model: result['content_type']['model']
        };
        this.searchModels.push(t);
      });
      this.activeModel = this.searchModels[0];
    });
  }

  toggleView() {
    this.basicSearchHistory = [];
    this.advancedSearchResult = [];
    this.modelSearchResult = {};
    this.nextUrl = 0;

    if (this.toggle) {
      this.api.getAdvanceSearchFilter(this.activeModel['model']).subscribe(result => {
        this.avaiableFilters = result[0].fields;
        this.searchUrl = result[0].url;
        this.search();
      });
    } else {
      if (this.searchInput.value) {
        this.getModelWiseResult();
      } else {
        this.getSearchHistory();
      }
    }
  }

  getModelWiseResult() {
    if (this.searchInput.value) {
      this.searchModels.forEach(model => {
        const searchTerm = model.url + this.searchInput.value;
        this.api.getBaseURL(searchTerm).subscribe(result => {
          this.modelSearchResult[model.model] = result['results'];
        });
      });
    }
  }

  search(params = {}) {
    if (this.searchInput.value) {
      if (this.activeFilter.length === 0) {
        params['search'] = this.searchInput.value;
      } else {
        this.activeFilter.forEach(val => {
          params[val] = this.searchInput.value;
        });
      }
    }
    this.api.getBaseURL(this.searchUrl + '?' + this.api.toQueryParams(params)).subscribe(result => {
      if (result['previous'] == null) {
        this.advancedSearchResult = result['results'];
      } else {
        this.advancedSearchResult = this.advancedSearchResult.concat(result['results']);
      }
      this.advancedResultCount = result['recordsTotal'];
      if (result['next'] !== null) {
        this.nextUrl += 10;
      } else {
        this.nextUrl = null;
      }
    }, (error: HttpErrorResponse) => {
      if (error.status === 400) {
        this.advancedSearchResult = [];
        this.nextUrl = null;
      this.advancedResultCount = 0;
      }
    });
  }

  isActiveFilter(key) {
    const index = this.activeFilter.indexOf(key);
    return index >= 0 ? true : false;
  }

  updateActiveFilter(key) {
    const index = this.activeFilter.indexOf(key);
    if (index >= 0) {
      this.activeFilter.splice(index, 1);
    } else {
      this.activeFilter = [];
      this.activeFilter.push(key);
    }
  }

  action(searchTerm, model) {
    let data = {};
    data['content_type'] = model;
    data['value'] = searchTerm;
    this.api.postSearchHistory(data).subscribe();
    this.navigations(model, searchTerm.id);
  }

  actionOnSearch(searchTerm, content_type = null) {
    let data = {};
    let id;
    if (!this.toggle && (!this.searchInput.value || (this.searchInput.value && this.searchInput.value.length == 0))) {
      data = searchTerm;
      id = searchTerm['value']['id'];
    } else {
      if (content_type == null) {
        data['content_type'] = this.activeModel['model'];
      } else {
        data['content_type'] = content_type;
      }
      data['value'] = searchTerm;
      id = searchTerm['id'];
    }
    this.api.postSearchHistory(data).subscribe();
    this.navigations(data['content_type'], id);
  }

  navigations(model, id) {
    const action = SearchConfig.SEARCH_ACTION[model];
    if (action) {
      switch(action.type) {
        case (SearchConfig.LINK):
          if (typeof action.url  === 'string' || action.url  instanceof String) {
            this.router.navigateByUrl(action.url + id);
          }
          break;
      }
      this.closeDialog();
    }
  }

  getSearchHistory(length = 0) {
    this.api.getSearchHistory(length).subscribe(result => {
      if (result['previous'] == null) {
        this.basicSearchHistory = result['results'];
      } else {
        this.basicSearchHistory = this.basicSearchHistory.concat(result['results']);
      }
      if (result['next']) {
        this.nextUrl += 10;
      } else {
        this.nextUrl = null;
      }
    });
  }

  showMore(model) {
    this.activeModel = model;
    this.toggle = true;
    this.toggleView();
  }

  getContentIcon(content_type) {
    return SearchConfig.CONTENT_ICONS[content_type];
  }

  closeDialog() {
    this.dataShare.toggleGlobalSearch(false);
  }
}
