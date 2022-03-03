import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoutingDocsComponent } from './routing-docs.component';

describe('RoutingDocsComponent', () => {
	let component: RoutingDocsComponent;
	let fixture: ComponentFixture<RoutingDocsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RoutingDocsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RoutingDocsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
