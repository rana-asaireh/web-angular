import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InterviewProcessLogComponent } from './interview-process-log.component';

describe('InterviewProcessLogComponent', () => {
	let component: InterviewProcessLogComponent;
	let fixture: ComponentFixture<InterviewProcessLogComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InterviewProcessLogComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InterviewProcessLogComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
