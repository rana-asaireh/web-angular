/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { InterviewTypesWithIconComponent } from './interview-types-with-icon.component';

describe('InterviewTypesWithIconComponent', () => {
	let component: InterviewTypesWithIconComponent;
	let fixture: ComponentFixture<InterviewTypesWithIconComponent>;

	beforeEach(async(() => {
		TestBed.configureTestingModule({
			declarations: [InterviewTypesWithIconComponent],
		}).compileComponents();
	}));

	beforeEach(() => {
		fixture = TestBed.createComponent(InterviewTypesWithIconComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
