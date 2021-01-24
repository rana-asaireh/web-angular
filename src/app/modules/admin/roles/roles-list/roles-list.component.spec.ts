import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslateTestingModule } from 'ngx-translate-testing';
import { By } from '@angular/platform-browser';
import { SharedModule } from 'src/app/shared/shared.module';
import { MockRolesService } from '../services/mock-roles.service';
import { RolesService } from '../services/roles.service';

import { RolesListComponent } from './roles-list.component';

describe('RolesListComponent', () => {
  let component: RolesListComponent;
  let fixture: ComponentFixture<RolesListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RolesListComponent ],
      providers: [
				{
					provide: RolesService,
					useClass: MockRolesService,
				},
      ],
      imports: [
				HttpClientModule,
				SharedModule,
				RouterTestingModule,
				TranslateTestingModule.withTranslations('en', require('src/assets/i18n/en.json')),
			],

    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RolesListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

	it('should have header', fakeAsync(() => {
		component.ngOnInit();
		tick();
		const header: HTMLSelectElement = fixture.debugElement.query(By.css('.page-head')).nativeElement;
		expect(header).toBeTruthy();
	}));

	it('should have pagination', fakeAsync(() => {
		component.ngOnInit();
		tick();
		const pagination: HTMLSelectElement = fixture.debugElement.query(By.css('hyr-pagination')).nativeElement;
		expect(pagination).toBeTruthy();
	}));

	it('should have list', fakeAsync(() => {
		component.ngOnInit();
		tick();
		const listCard: HTMLSelectElement = fixture.debugElement.query(By.css('hyr-list-card')).nativeElement;
		expect(listCard).toBeTruthy();
	}));
});
