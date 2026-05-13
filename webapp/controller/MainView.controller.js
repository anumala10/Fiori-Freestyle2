sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "demo/demo1/model/formatter"
], function (
    Controller,
    JSONModel,
    Filter,
    FilterOperator,
    MessageBox,
    MessageToast,
    formatter
) {
    "use strict";

    return Controller.extend("demo.demo1.controller.MainView", {
        formatter: formatter,

        onInit: function () {
            this.getView().setModel(new JSONModel({}), "selected");
        },

        onListUpdateFinished: function () {
            var oList = this.byId("invoiceList");
            var aItems = oList.getItems();

            if (!oList.getSelectedItem() && aItems.length > 0) {
                oList.setSelectedItem(aItems[0]);
                this._setSelectedInvoice(aItems[0].getBindingContext("invoices"));
            }
        },

        onSelectionChange: function (oEvent) {
            var oListItem = oEvent.getParameter("listItem");
            var oContext = oListItem.getBindingContext("invoices");

            this._setSelectedInvoice(oContext);
        },

        _setSelectedInvoice: function (oContext) {
            var oInvoice = Object.assign({}, oContext.getObject());

            oInvoice._path = oContext.getPath();
            this.getView().getModel("selected").setData(oInvoice);
        },

        onSearch: function (oEvent) {
            var sValue = oEvent.getParameter("newValue") || "";
            var oList = this.byId("invoiceList");
            var oBinding = oList.getBinding("items");
            var aFilters = [];

            if (sValue) {
                aFilters.push(new Filter({
                    filters: [
                        new Filter("InvoiceId", FilterOperator.Contains, sValue),
                        new Filter("Vendor", FilterOperator.Contains, sValue)
                    ],
                    and: false
                }));
            }

            oBinding.filter(aFilters);
        },

        onApprove: function () {
            this._confirmAndUpdateStatus("Approved");
        },

        onReject: function () {
            this._confirmAndUpdateStatus("Rejected");
        },

        _confirmAndUpdateStatus: function (sNewStatus) {
            var oSelectedData = this.getView().getModel("selected").getData();

            if (!oSelectedData.InvoiceId) {
                MessageToast.show("Please select an invoice first.");
                return;
            }

            if (oSelectedData.Status !== "Pending") {
                MessageToast.show("Only pending invoices can be updated.");
                return;
            }

            MessageBox.confirm(
                "Are you sure you want to " + sNewStatus.toLowerCase() + " invoice " + oSelectedData.InvoiceId + "?",
                {
                    emphasizedAction: MessageBox.Action.OK,
                    actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
                    onClose: function (sAction) {
                        if (sAction === MessageBox.Action.OK) {
                            this._updateStatus(sNewStatus);
                        }
                    }.bind(this)
                }
            );
        },

        _updateStatus: function (sNewStatus) {
            var oInvoicesModel = this.getView().getModel("invoices");
            var oSelectedModel = this.getView().getModel("selected");
            var oSelectedData = oSelectedModel.getData();
            var sBasePath = oSelectedData._path;

            oInvoicesModel.setProperty(sBasePath + "/Status", sNewStatus);
            oSelectedModel.setProperty("/Status", sNewStatus);

            MessageToast.show("Invoice " + oSelectedData.InvoiceId + " " + sNewStatus.toLowerCase() + " successfully.");
        }
    });
});
