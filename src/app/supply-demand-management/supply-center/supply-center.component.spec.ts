import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupplyCenterComponent } from './supply-center.component';

describe('SupplyCenterComponent', () => {
  let component: SupplyCenterComponent;
  let fixture: ComponentFixture<SupplyCenterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SupplyCenterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SupplyCenterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
