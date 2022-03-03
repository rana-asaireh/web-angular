import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoutingDocsListComponent } from './routing-docs-list.component';

describe('RoutingDocsListComponent', () => {
	let component: RoutingDocsListComponent;
	let fixture: ComponentFixture<RoutingDocsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RoutingDocsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RoutingDocsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
