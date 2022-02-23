import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EvaluationFormLayoutPreviewComponent } from './evaluation-form-layout-preview.component';

describe('EvaluationFormLayoutPreviewComponent', () => {
	let component: EvaluationFormLayoutPreviewComponent;
	let fixture: ComponentFixture<EvaluationFormLayoutPreviewComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EvaluationFormLayoutPreviewComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EvaluationFormLayoutPreviewComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
