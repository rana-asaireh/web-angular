import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApproversModalV2Component } from './approvers-modal-v2.component';

describe('ApproversModalV2Component', () => {
	let component: ApproversModalV2Component;
	let fixture: ComponentFixture<ApproversModalV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApproversModalV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApproversModalV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
