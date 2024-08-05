import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedProfileV2Component } from './shared-profile-v2.component';

describe('SharedProfileV2Component', () => {
	let component: SharedProfileV2Component;
	let fixture: ComponentFixture<SharedProfileV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedProfileV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedProfileV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
