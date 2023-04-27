import { Component, AfterViewInit, ViewChild, ElementRef, HostListener, Renderer2, ChangeDetectorRef, Inject, ChangeDetectionStrategy } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { UntypedFormControl } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { BsModalService } from 'ngx-bootstrap/modal';
import { SearchConfig } from 'src/app/_config/search.config';
import { Utility } from 'src/app/_helper/utils';
import { SearchHistory } from 'src/app/_models/searchHistory.model';
import { ApiService } from 'src/app/_services/api.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { TexthighlightPipe } from 'src/app/_pipes/highlight/texthighlight.pipe';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
	selector: 'app-search',
	templateUrl: './search.component.html',
	styleUrls: ['./search.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class SearchComponent implements AfterViewInit {
	@ViewChild('inputSearchField', { static: true }) inputSearchField: ElementRef;
	searchInput = new UntypedFormControl();
	toggle = false;
	timeout: any = null;
	searchModels = [];
	nextUrl = 0;
	showDropDown = false;
	activeModel: any;
	activeFilter: Array<string> = [];
	avaiableFilters: any;
	searchUrl: string;
	advancedSearchResult: Array<any> = new Array<any>();
	advancedResultCount: number;
	basicSearchHistory: Array<any> = new Array<any>();
	modelWiseSearchHistory: Array<any> = new Array<any>();
	modelSearchResult = {};
	modelSearchCount = {};
	isSearchEmpty = true;
	basicSearchFetch = false;
	advanceSearchFetch = false;
	placeholder = 'anything';
	tooltip: HTMLElement;
	offset = 10;
	featureSearchFlag = false;
	featureSearch = [];

	constructor(private api: ApiService,
		private highlight: TexthighlightPipe,
		private renderer: Renderer2,
		private cell: ElementRef,
		private modalService: BsModalService,
		private cdr: ChangeDetectorRef,
		@Inject(DOCUMENT) private document: Document,
		private formUtilService: FormUtilService,
		private dataShare: DataShareService) { }

	ngAfterViewInit() {
		this.getActiveSearchModels();
		this.renderer.setStyle(this.document.body, 'overflow-y', 'auto');
		setTimeout(() => this.inputSearchField.nativeElement.focus());
		this.onKeySearch();
		this.cdr.detectChanges();
	}

	onKeySearch(event: any = null) {
		if (this.inputSearchField) {
			this.advanceSearchFetch = false;
			this.basicSearchFetch = false;
			clearTimeout(this.timeout);
			this.timeout = setTimeout(() => {
				this.toggleView();
			}, 500);
		}
	}

	getActiveSearchModels() {
		this.api.getConfiguration('type=GlobalSearchConfig').subscribe(results => {
			this.searchModels = results.map(model => model.config).sort((a, b) => a.orderingNumber - b.orderingNumber);
			this.activeModel = this.searchModels[0];
			this.cdr.detectChanges();
		});
	}

	toggleView() {
		this.basicSearchHistory = [];
		this.advancedSearchResult = [];
		this.modelSearchResult = {};
		this.modelSearchCount = {};
		this.nextUrl = 0;
		if (this.toggle) {
			let currentSearchModel = this.searchModels.find(model => model.content_type == this.activeModel['content_type']);
			this.placeholder = this.activeModel['name'].toLowerCase();
			this.avaiableFilters = currentSearchModel.fields;
			if (this.searchInput.value) {
				this.advanceSearchFetch = false;
				this.searchUrl = currentSearchModel.url;
				this.search();
			} else {
				this.basicSearchFetch = false;
				this.getSearchHistory();
			}
		} else {
			this.placeholder = 'anything';
			this.basicSearchFetch = false;
			if (this.searchInput.value) {
				this.getModelWiseResult();
			} else {
				this.getSearchHistory();
			}
		}
	}

	getModelWiseResult() {
		if (this.searchInput.value) {
			this.isSearchEmpty = true;
			let count = 0;
			this.searchModels.forEach(model => {
				model['SearchResultLength'] = 3;
				let searchFields = '';
				if (model['basic_search_fields_dataKeys']) {
					searchFields = '&search_fields=' + model['basic_search_fields_dataKeys'];
				}
				const searchTerm = model.url + "search=" + this.searchInput.value + "&length=3" + searchFields;
				this.api.getBaseURL(searchTerm).subscribe(result => {
					this.modelSearchResult[model.content_type] = result['results'];
					this.modelSearchCount[model.content_type] = result['recordsTotal'];
					count += 1;
					if (result['results'].length > 0) {
						this.isSearchEmpty = false;
					}
					if (count === this.searchModels.length) {
						this.basicSearchFetch = true;
					}
					this.cdr.detectChanges();
				});
			});
		}
	}

	search(params = {}) {
		if (this.searchInput.value) {
			if (this.activeFilter.length === 0) {
				params['search'] = this.searchInput.value;
				params['search_fields'] = this.activeModel['basic_search_fields_dataKeys'];
			} else {
				this.activeFilter.forEach(val => {
					params[val] = this.searchInput.value;
				});
			}
		}
		this.api.getBaseURL(this.searchUrl + this.api.toQueryParams(params)).subscribe({ next: result => {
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
			this.advanceSearchFetch = true;
			this.cdr.detectChanges();
		}, error: (error: HttpErrorResponse) => {
			if (error.status === 400) {
				this.advancedSearchResult = [];
				this.nextUrl = null;
				this.advancedResultCount = 0;
			}
			this.cdr.detectChanges();
		}});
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
		let data = new SearchHistory();

		data.content_type = model;
		data['value'] = searchTerm;
		this.api.postSearchHistory(data).subscribe();
		this.navigations(data, searchTerm.id);
	}

	actionOnSearch(searchTerm) {
		let data = new SearchHistory();
		let value = {};
		if (!this.toggle && (!this.searchInput.value || (this.searchInput.value && this.searchInput.value.length == 0))) {
			Object.assign(value, searchTerm['value']);
			data.content_type = searchTerm['content_type'];
			if (searchTerm['value'].hasOwnProperty('logoImage') && searchTerm['value']['logoImage'].startsWith('#')) {
				value['logoImage'] = null;
			} else {
				value['logoImage'] = searchTerm['value']['logoImage'];
			}
			data.value = value;
		} else {
			data.content_type = this.activeModel['content_type'];
			if (typeof searchTerm.value === 'object') {
				// Advance search history navigation
				Object.assign(value, searchTerm['value']);
			} else {
				// Advance search result navigation
				Object.assign(value, searchTerm);
			}
			data.value = value;
		}

		 if(data.value && data.value.name && data.value.id) {
		   this.api.postSearchHistory(data).subscribe();
		 }
		this.navigations(data, data.value.id);
	}

	navigations(data, id) {
		const action = this.searchModels.find(el => el.content_type === data['content_type']);
		if (action) {
			switch (action.controlType) {
				case (SearchConfig.LINK):
					if (typeof action.actionPoint === 'string' || action.actionPoint instanceof String) {
						const url = action.actionPoint.toString().concat(id.toString());
						window.open(url, '_blank');
					}
					break;
				case (SearchConfig.SEARCH_FEATURES):			
					if (data && data.hasOwnProperty('value')) {
						this.openCreateWizard(data['value']);
					}
					break;
			}
		}
	}

	openCreateWizard(config) {
		if (config && config.type) {
			if (config.type !== 'link') {
				this.modalService.hide(12);
				this.renderer.setStyle(this.document.body, 'overflow-y', 'auto');
			}
			
			this.formUtilService.setCreateEntityForm(config, false, {}, {});
		}
	}

	getSearchHistory(length = 0) {
		this.api.getSearchHistory(length).subscribe(result => {
			result['results'] = this.randomColorLogo(result['results']);
			if (result['previous'] == null) {
				this.basicSearchHistory = result['results'];
				console.log(this.basicSearchHistory, this.searchModels);
			} else {
				this.basicSearchHistory = this.basicSearchHistory.concat(result['results']);
			}
			if (result['next']) {
				this.nextUrl += 10;
			} else {
				this.nextUrl = null;
			}
			if (this.toggle) {
				this.modelWiseSearchHistory = this.basicSearchHistory.filter(history => history.content_type === this.activeModel['model']);
			}
			this.basicSearchFetch = true;
			this.cdr.detectChanges();
		});
	}

	randomColorLogo(results) {
		const contentTypeAllowed = ['agency', 'advertiser', 'brand'];
		results.forEach(result => {
			if ('content_type' in result && result['content_type']) {
				if ((!Utility.validURL(result['value']['logoImage']) || result['value']['logoImage'] == null) && contentTypeAllowed.includes(result['content_type'])) {
					result['value']['logoImage'] = this.dataShare.getRandomColor();
				}
			}
		});
		return results;
	}

	showMore(model) {
		this.activeModel = model;
		this.toggle = true;
		this.toggleView();
	}

	closeDialog() {
		this.modalService.hide(12);
		this.renderer.setStyle(this.document.body, 'overflow-y', 'auto');
	}

	getInnerHTML(data, index) {
		var elmnt = document.getElementById("data-search-" + index);
		if (data.value && data.content_type) {
			return this.highlight.transform(data.value, this.searchInput.value, elmnt.offsetWidth);
		} else {
			return this.highlight.transform(data, this.searchInput.value, elmnt.offsetWidth);
		}
	}

	onMouseEnter(data, index) {
		if (data && data.toolTipText) {
			this.show(data.toolTipText, index);
		} else if (data && data.value && data.value.toolTipText) {
			this.show(data.value.toolTipText, index);
		} else {
			if (this.tooltip) {
				this.hide();
			}
		}
	}

	onMouseLeave() {
		this.hide();
	}

	show(text, index) {
		this.create(text);
		this.setPosition(index);
		this.renderer.addClass(this.tooltip, 'tooltip');
		this.renderer.addClass(this.tooltip, 'ng-tooltip-show');
	}

	hide() {
		if (this.tooltip) {
			this.renderer.removeClass(this.tooltip, 'ng-tooltip-show');
			this.renderer.removeClass(this.tooltip, 'tooltip');
			window.setTimeout(() => {
				this.renderer.removeChild(document.body, this.tooltip);
				let doc = document.getElementsByClassName('ng-tooltip ng-tooltip-top');
				for (let i = 0; i <= doc.length; i++) {
					this.renderer.removeChild(document.body, doc[0]);
				}
				this.tooltip = null;
			});
		}
	}

	create(text) {
		this.tooltip = this.renderer.createElement('span');
		this.renderer.appendChild(
			this.tooltip,
			this.renderer.createText(text) // textNode
		);
		this.renderer.appendChild(document.body, this.tooltip);
		this.renderer.addClass(this.tooltip, 'ng-tooltip');
	}

	setPosition(index) {
		const elmnt = document.getElementById("data-row-" + index);
		let paddingTop = 0;
		const hostPos = this.cell.nativeElement.getBoundingClientRect();
		const tooltipPos = this.tooltip.getBoundingClientRect();
		const scrollPos = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
		let style = getComputedStyle(this.cell.nativeElement);
		if (style.paddingTop) {
			paddingTop = parseInt(style.paddingTop.split('p')[0]);
		}
		//topPosition
		let topForTopTooltip = hostPos.top - tooltipPos.height - this.offset + scrollPos + paddingTop;
		let leftForTopTooltip = hostPos.left + (hostPos.width - tooltipPos.width) / 2;

		this.renderer.setStyle(this.tooltip, 'top', `${topForTopTooltip + elmnt.offsetTop + 2 * elmnt.offsetHeight - (elmnt.parentElement.scrollTop)}px`);
		this.renderer.setStyle(this.tooltip, 'left', `${leftForTopTooltip}px`);
		this.renderer.addClass(this.tooltip, `ng-tooltip-top`);
		this.renderer.setStyle(this.tooltip, `z-index`, 10000);
	}

	getContentIcon(model) {
		return this.searchModels.find(el => el.content_type === model)['icon_classes'];
	}

	isHTMLString(value) {
		if (value && (value.includes("<div") || value.includes("<span"))) {
			return true;
		}
		return false;
	}

	@HostListener('scroll')
	scroller(id: string) {
		let obj = document.getElementById(id);
		let objScrollHeight = Math.round(obj.scrollTop);
		if ((objScrollHeight) === (obj.scrollHeight - obj.offsetHeight) && this.nextUrl) {
			if (this.toggle) {
				this.search({ 'start': this.nextUrl });
			} else {
				this.getSearchHistory(this.nextUrl);
			}
		}
	}
}
