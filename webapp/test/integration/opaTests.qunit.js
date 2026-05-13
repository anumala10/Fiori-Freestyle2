/* global QUnit */
QUnit.config.autostart = false;

sap.ui.require(["demo/demo1/test/integration/AllJourneys"
], function () {
	QUnit.start();
});
