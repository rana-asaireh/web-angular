import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApproversFormComponent } from './approvers-form.component';

describe('ApproversFormComponent', () => {
	let component: ApproversFormComponent;
	let fixture: ComponentFixture<ApproversFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApproversFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApproversFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
