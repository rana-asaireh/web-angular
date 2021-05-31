import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedApplicationsListComponent } from './shared-applications-list.component';

describe('SharedApplicationsListComponent', () => {
	let component: SharedApplicationsListComponent;
	let fixture: ComponentFixture<SharedApplicationsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedApplicationsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedApplicationsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
