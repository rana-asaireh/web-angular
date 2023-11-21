import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedProfileHeaderV2Component } from './shared-profile-header-v2.component';

describe('SharedProfileHeaderV2Component', () => {
	let component: SharedProfileHeaderV2Component;
	let fixture: ComponentFixture<SharedProfileHeaderV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedProfileHeaderV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedProfileHeaderV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
