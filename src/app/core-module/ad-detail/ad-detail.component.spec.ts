/* Testing Modules */
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';

/* Services */
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';

import { AdDetailComponent } from './ad-detail.component';

describe('AdDetailComponent', () => {
  let component: AdDetailComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        RouterTestingModule
      ],
      providers: [
        AdDetailComponent,
        DataShareService,
        BreadcrumbService
      ]
    });
    component = TestBed.inject(AdDetailComponent);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it ('should set all variables correctly', () => {
      component.ngOnInit();
      expect(component.page).toBe(DatatableConfig.AD_DETAIL);
    });
  });

  describe('getBaseData', () => {
    it ('should set all proper variables', fakeAsync(() => {
      const result = {
        current_user_permission: 'some',
        name: 'some',
        leadStatusWidget: 'some',
        advertiser: {
            name: 'some'
        },
        brand: {
            name: 'some'
        },
        leadOptions: []
      };
      component.getBaseData(result);
      expect(component.data).toBe(result);
      expect(component.loaded).toBe(true);
      tick(300);
    }));
  });

  describe('ngOnDestroy', () => {
    it ('should call ngOnDestroy', () => {
      component.ngOnInit();
      const subscriptionSpy = spyOn(component.routeSubscription, 'unsubscribe');
      component.ngOnDestroy();
      expect(subscriptionSpy).toHaveBeenCalled();
    });
  });
});
