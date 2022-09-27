import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedJobLoadedCvsListV2Component } from './shared-job-loaded-cvs-list-v2.component';

describe('SharedJobLoadedCvsListV2Component', () => {
	let component: SharedJobLoadedCvsListV2Component;
	let fixture: ComponentFixture<SharedJobLoadedCvsListV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedJobLoadedCvsListV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedJobLoadedCvsListV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
