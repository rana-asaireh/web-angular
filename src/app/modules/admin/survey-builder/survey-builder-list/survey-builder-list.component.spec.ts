import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SurveyBuilderListComponent } from './survey-builder-list.component';

describe('SurveyBuilderListComponent', () => {
	let component: SurveyBuilderListComponent;
	let fixture: ComponentFixture<SurveyBuilderListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SurveyBuilderListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SurveyBuilderListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
