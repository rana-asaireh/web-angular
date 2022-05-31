import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SurveyBuilderLayoutListComponent } from './survey-builder-layout-list.component';

describe('SurveyBuilderLayoutListComponent', () => {
	let component: SurveyBuilderLayoutListComponent;
	let fixture: ComponentFixture<SurveyBuilderLayoutListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SurveyBuilderLayoutListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SurveyBuilderLayoutListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
