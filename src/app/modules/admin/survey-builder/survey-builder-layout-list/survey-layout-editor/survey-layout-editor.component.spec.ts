import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SurveyLayoutEditorComponent } from './survey-layout-editor.component';

describe('SurveyLayoutEditorComponent', () => {
	let component: SurveyLayoutEditorComponent;
	let fixture: ComponentFixture<SurveyLayoutEditorComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SurveyLayoutEditorComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SurveyLayoutEditorComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
