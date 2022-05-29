import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EvaluationFormLayoutListComponent } from './evaluation-form-layout-list.component';

describe('EvaluationFormLayoutListComponent', () => {
	let component: EvaluationFormLayoutListComponent;
	let fixture: ComponentFixture<EvaluationFormLayoutListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EvaluationFormLayoutListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EvaluationFormLayoutListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
