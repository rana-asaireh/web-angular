import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssessmentProcessLogComponent } from './assessment-process-log.component';

describe('AssessmentProcessLogComponent', () => {
	let component: AssessmentProcessLogComponent;
	let fixture: ComponentFixture<AssessmentProcessLogComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AssessmentProcessLogComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AssessmentProcessLogComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
