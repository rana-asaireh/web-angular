import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EvaluationFormLayoutEditorComponent } from './evaluation-form-layout-editor.component';

describe('EvaluationFormLayoutEditorComponent', () => {
	let component: EvaluationFormLayoutEditorComponent;
	let fixture: ComponentFixture<EvaluationFormLayoutEditorComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EvaluationFormLayoutEditorComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EvaluationFormLayoutEditorComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
