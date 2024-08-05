import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateTestingModule } from 'ngx-translate-testing';

import { SharedFiltersComponent } from './shared-filters.component';

describe('SharedFiltersComponent', () => {
	let component: SharedFiltersComponent;
	let fixture: ComponentFixture<SharedFiltersComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [TranslateTestingModule.withTranslations('en', require('src/assets/i18n/en.json'))],
			declarations: [SharedFiltersComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedFiltersComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
