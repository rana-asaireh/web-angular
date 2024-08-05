import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InterviewsV2Component } from './interviews-v2.component';

describe('InterviewsV2Component', () => {
	let component: InterviewsV2Component;
	let fixture: ComponentFixture<InterviewsV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InterviewsV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InterviewsV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
