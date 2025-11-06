import path from "path";

const getLeaseAgreement = async () => {
  const { Page, Text, View, Document, StyleSheet, Font } = await import(
    "@react-pdf/renderer"
  );

  // Register fonts
  Font.register({
    family: "Outfit",
    fonts: [
      { src: path.join(__dirname, "..", "fonts", "Outfit-Regular.ttf") },
      {
        src: path.join(__dirname, "..", "fonts", "Outfit-Bold.ttf"),
        fontWeight: "bold",
      },
      {
        src: path.join(__dirname, "..", "fonts", "Outfit-SemiBold.ttf"),
        fontWeight: "semibold",
      },
    ],
  });

  // Create styles
  const styles = StyleSheet.create({
    page: {
      backgroundColor: "#ffffff",
      padding: 30,
      fontFamily: "Outfit",
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 30,
      borderBottom: 2,
      borderBottomColor: "#166434",
      paddingBottom: 20,
    },
    companyInfo: {
      flex: 1,
    },
    companyName: {
      fontSize: 24,
      fontWeight: "bold",
      color: "#166434",
      marginBottom: 5,
    },
    companyDetails: {
      fontSize: 10,
      color: "#6B7280",
      lineHeight: 1.4,
    },
    agreementInfo: {
      alignItems: "flex-end",
    },
    agreementTitle: {
      fontSize: 20,
      fontWeight: "bold",
      color: "#1F2937",
      marginBottom: 10,
    },
    agreementDetails: {
      fontSize: 10,
      color: "#6B7280",
      lineHeight: 1.4,
    },
    section: {
      marginBottom: 20,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: "bold",
      color: "#1F2937",
      marginBottom: 10,
      borderBottom: 1,
      borderBottomColor: "#E5E7EB",
      paddingBottom: 5,
    },
    partyInfo: {
      backgroundColor: "#F9FAFB",
      padding: 15,
      borderRadius: 4,
      marginBottom: 15,
    },
    partyText: {
      fontSize: 10,
      color: "#374151",
      lineHeight: 1.4,
      marginBottom: 5,
    },
    partyLabel: {
      fontSize: 10,
      fontWeight: "bold",
      color: "#166434",
      marginBottom: 3,
    },
    bikeInfo: {
      backgroundColor: "#F9FAFB",
      padding: 15,
      borderRadius: 4,
      marginBottom: 15,
    },
    bikeInfoRow: {
      flexDirection: "row",
      marginBottom: 5,
    },
    bikeInfoLabel: {
      fontSize: 10,
      fontWeight: "bold",
      color: "#374151",
      width: 120,
    },
    bikeInfoValue: {
      fontSize: 10,
      color: "#374151",
      flex: 1,
    },
    termsSection: {
      marginTop: 20,
    },
    termItem: {
      marginBottom: 12,
    },
    termTitle: {
      fontSize: 11,
      fontWeight: "bold",
      color: "#1F2937",
      marginBottom: 5,
    },
    termText: {
      fontSize: 9,
      color: "#374151",
      lineHeight: 1.4,
    },
    signatureSection: {
      marginTop: 40,
      flexDirection: "row",
      justifyContent: "space-between",
      paddingTop: 30,
      borderTop: 1,
      borderTopColor: "#E5E7EB",
    },
    signatureBox: {
      width: "45%",
    },
    signatureLine: {
      borderBottom: 1,
      borderBottomColor: "#000",
      marginTop: 50,
      marginBottom: 5,
    },
    signatureLabel: {
      fontSize: 10,
      color: "#6B7280",
      textAlign: "center",
    },
    signatureDate: {
      fontSize: 9,
      color: "#9CA3AF",
      textAlign: "center",
      marginTop: 5,
    },
    checklistSection: {
      marginTop: 20,
    },
    checklistTable: {
      marginTop: 10,
    },
    checklistRow: {
      flexDirection: "row",
      borderBottom: 1,
      borderBottomColor: "#E5E7EB",
      paddingVertical: 6,
      paddingHorizontal: 10,
    },
    checklistItem: {
      fontSize: 9,
      color: "#374151",
      flex: 1,
    },
    checklistCheck: {
      fontSize: 9,
      color: "#374151",
      width: 40,
      textAlign: "center",
    },
    footer: {
      marginTop: 30,
      paddingTop: 20,
      borderTop: 1,
      borderTopColor: "#E5E7EB",
    },
    footerText: {
      fontSize: 8,
      color: "#9CA3AF",
      textAlign: "center",
      lineHeight: 1.4,
    },
  });

  // Main Document Component
  const LeaseAgreementDocument = ({ bookingData }) => {
    const booking = bookingData?.booking || bookingData;
    const bike = booking?.bike || bookingData?.bike;
    const lessee = booking?.user || bookingData?.user;
    const lessor = bike?.owner || bookingData?.lessor;

    const formatDate = (date: Date | string) => {
      if (!date) return "N/A";
      const d = new Date(date);
      return d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    };

    const inspectionChecklist = booking?.inspectionChecklistBefore || {
      frame: { condition: "", notes: "" },
      wheels: { condition: "", notes: "" },
      brakes: { condition: "", notes: "" },
      gears: { condition: "", notes: "" },
      accessories: { condition: "", notes: "" },
      general: { condition: "", notes: "" },
    };

    return (
      <Document>
        <Page size="A4" style={styles.page}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.companyInfo}>
              <Text style={styles.companyName}>MinCykel</Text>
              <Text style={styles.companyDetails}>
                Stockholmsgatan 123, 111 11 Stockholm{"\n"}
                Phone: +46 70 123 45 67{"\n"}
                Email: rentals@mincykel.se{"\n"}
                www.mincykel.se
              </Text>
            </View>
            <View style={styles.agreementInfo}>
              <Text style={styles.agreementTitle}>BICYCLE LEASE AGREEMENT</Text>
              <Text style={styles.agreementDetails}>
                Agreement #: {booking?.id || "N/A"}
                {"\n"}
                Date: {formatDate(booking?.createdAt || new Date())}
              </Text>
            </View>
          </View>

          {/* Parties Involved */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>PARTIES INVOLVED</Text>
            
            <View style={styles.partyInfo}>
              <Text style={styles.partyLabel}>LESSOR (Owner):</Text>
              <Text style={styles.partyText}>
                Name: {lessor?.name || lessor?.firstName + " " + lessor?.lastName || "N/A"}
                {"\n"}
                Email: {lessor?.email || "N/A"}
                {"\n"}
                Phone: {lessor?.phone || "N/A"}
                {"\n"}
                Address: {bike?.address?.street || "N/A"}, {bike?.address?.city || "N/A"}
              </Text>
            </View>

            <View style={styles.partyInfo}>
              <Text style={styles.partyLabel}>LESSEE (Renter):</Text>
              <Text style={styles.partyText}>
                Name: {lessee?.name || lessee?.firstName + " " + lessee?.lastName || "N/A"}
                {"\n"}
                Email: {lessee?.email || "N/A"}
                {"\n"}
                Phone: {lessee?.phone || "N/A"}
                {"\n"}
                Government ID: {lessee?.governmentId || "N/A"}
                {"\n"}
                Personal Number: {lessee?.personalNumber || "N/A"}
                {"\n"}
                {"\n"}
                Emergency Contact:
                {"\n"}
                Name: {lessee?.emergencyContactName || "N/A"}
                {"\n"}
                Phone: {lessee?.emergencyContactPhone || "N/A"}
                {"\n"}
                Email: {lessee?.emergencyContactEmail || "N/A"}
                {"\n"}
                Relation: {lessee?.emergencyContactRelation || "N/A"}
              </Text>
            </View>
          </View>

          {/* Bike Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>BIKE DESCRIPTION</Text>
            <View style={styles.bikeInfo}>
              <View style={styles.bikeInfoRow}>
                <Text style={styles.bikeInfoLabel}>Make/Brand:</Text>
                <Text style={styles.bikeInfoValue}>{bike?.brand || "N/A"}</Text>
              </View>
              <View style={styles.bikeInfoRow}>
                <Text style={styles.bikeInfoLabel}>Model:</Text>
                <Text style={styles.bikeInfoValue}>{bike?.model || "N/A"}</Text>
              </View>
              <View style={styles.bikeInfoRow}>
                <Text style={styles.bikeInfoLabel}>Category:</Text>
                <Text style={styles.bikeInfoValue}>{bike?.category || "N/A"} - {bike?.subCategory || ""}</Text>
              </View>
              <View style={styles.bikeInfoRow}>
                <Text style={styles.bikeInfoLabel}>Serial Number:</Text>
                <Text style={styles.bikeInfoValue}>{bike?.serialNumber || "N/A"}</Text>
              </View>
              <View style={styles.bikeInfoRow}>
                <Text style={styles.bikeInfoLabel}>Colour:</Text>
                <Text style={styles.bikeInfoValue}>{bike?.colour || "N/A"}</Text>
              </View>
              <View style={styles.bikeInfoRow}>
                <Text style={styles.bikeInfoLabel}>Size:</Text>
                <Text style={styles.bikeInfoValue}>{bike?.size || "N/A"}</Text>
              </View>
              <View style={styles.bikeInfoRow}>
                <Text style={styles.bikeInfoLabel}>Condition:</Text>
                <Text style={styles.bikeInfoValue}>{bike?.condition || "N/A"}</Text>
              </View>
              <View style={styles.bikeInfoRow}>
                <Text style={styles.bikeInfoLabel}>Accessories:</Text>
                <Text style={styles.bikeInfoValue}>
                  {bike?.accessories && bike.accessories.length > 0
                    ? bike.accessories.join(", ")
                    : "None"}
                </Text>
              </View>
              <View style={styles.bikeInfoRow}>
                <Text style={styles.bikeInfoLabel}>Value:</Text>
                <Text style={styles.bikeInfoValue}>
                  {bike?.purchaseValue ? `${bike.purchaseValue} SEK` : "N/A"}
                </Text>
              </View>
            </View>
          </View>

          {/* Lease Term */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>LEASE TERM</Text>
            <View style={styles.partyInfo}>
              <Text style={styles.partyText}>
                Start Date: {formatDate(booking?.startTime)}
                {"\n"}
                End Date: {formatDate(booking?.endTime)}
                {"\n"}
                Pickup Time: {booking?.pickupTime || "14:00"}
                {"\n"}
                Return Time: {booking?.returnTime || "12:00"}
                {"\n"}
                Duration: {booking?.days || 0} day(s)
              </Text>
            </View>
          </View>

          {/* Lease Payment */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>LEASE PAYMENT</Text>
            <View style={styles.partyInfo}>
              <Text style={styles.partyText}>
                Daily Rate: {bike?.dailyRate || 0} SEK/day
                {"\n"}
                Total Amount: {booking?.totalAmount || 0} SEK
                {"\n"}
                Discount: {booking?.discountAmount || 0} SEK
                {"\n"}
                Payment Status: {booking?.paymentStatus || "Pending"}
              </Text>
            </View>
          </View>

          {/* Deposit */}
          {bike?.requireDeposit && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>DEPOSIT</Text>
              <Text style={styles.termText}>
                A security deposit may be required. Details will be provided separately.
              </Text>
            </View>
          )}

          {/* Intended Use */}
          {booking?.intendedUse && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>INTENDED USE</Text>
              <Text style={styles.termText}>{booking.intendedUse}</Text>
            </View>
          )}

          {/* Terms and Conditions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>TERMS AND CONDITIONS</Text>
            
            <View style={styles.termItem}>
              <Text style={styles.termTitle}>1. Use of Bike</Text>
              <Text style={styles.termText}>
                The lessee agrees to use the bike only for the intended purpose described above. 
                The bike shall not be used for commercial purposes, racing, or any activity that 
                could cause excessive wear or damage.
              </Text>
            </View>

            <View style={styles.termItem}>
              <Text style={styles.termTitle}>2. Maintenance and Repairs</Text>
              <Text style={styles.termText}>
                The lessee is responsible for regular maintenance during the lease period. 
                Any repairs needed due to normal wear and tear are the responsibility of the lessor. 
                Repairs due to damage or misuse are the responsibility of the lessee.
              </Text>
            </View>

            <View style={styles.termItem}>
              <Text style={styles.termTitle}>3. Insurance and Liability</Text>
              <Text style={styles.termText}>
                The lessee is responsible for any damage, loss, or theft of the bike during the 
                lease period. The lessee should have appropriate insurance coverage. MinCykel 
                provides platform insurance as specified in our terms of service.
              </Text>
            </View>

            <View style={styles.termItem}>
              <Text style={styles.termTitle}>4. Return Condition</Text>
              <Text style={styles.termText}>
                The bike must be returned in the same condition as received, accounting for normal 
                wear and tear. The bike must be clean and all accessories must be returned.
              </Text>
            </View>

            <View style={styles.termItem}>
              <Text style={styles.termTitle}>5. Penalties</Text>
              <Text style={styles.termText}>
                Late return: 50 SEK per day. Damage beyond normal wear: Repair costs will be charged. 
                Theft: Full replacement value. Violation of terms may result in immediate termination 
                and additional penalties.
              </Text>
            </View>

            <View style={styles.termItem}>
              <Text style={styles.termTitle}>6. Termination</Text>
              <Text style={styles.termText}>
                Either party may terminate this agreement with written notice. The lessor may 
                terminate immediately if terms are violated. Upon termination, the bike must be 
                returned immediately.
              </Text>
            </View>
          </View>

          {/* Inspection Checklist */}
          <View style={styles.checklistSection}>
            <Text style={styles.sectionTitle}>INSPECTION CHECKLIST (Before Rental)</Text>
            <View style={styles.checklistTable}>
              <View style={styles.checklistRow}>
                <Text style={styles.checklistCheck}>Item</Text>
                <Text style={styles.checklistItem}>Condition</Text>
                <Text style={styles.checklistCheck}>OK</Text>
              </View>
              <View style={styles.checklistRow}>
                <Text style={styles.checklistItem}>Frame</Text>
                <Text style={styles.checklistItem}>
                  {inspectionChecklist.frame?.condition || "Good"}
                </Text>
                <Text style={styles.checklistCheck}>✓</Text>
              </View>
              <View style={styles.checklistRow}>
                <Text style={styles.checklistItem}>Wheels & Tires</Text>
                <Text style={styles.checklistItem}>
                  {inspectionChecklist.wheels?.condition || "Good"}
                </Text>
                <Text style={styles.checklistCheck}>✓</Text>
              </View>
              <View style={styles.checklistRow}>
                <Text style={styles.checklistItem}>Brakes</Text>
                <Text style={styles.checklistItem}>
                  {inspectionChecklist.brakes?.condition || "Good"}
                </Text>
                <Text style={styles.checklistCheck}>✓</Text>
              </View>
              <View style={styles.checklistRow}>
                <Text style={styles.checklistItem}>Gears</Text>
                <Text style={styles.checklistItem}>
                  {inspectionChecklist.gears?.condition || "Good"}
                </Text>
                <Text style={styles.checklistCheck}>✓</Text>
              </View>
              <View style={styles.checklistRow}>
                <Text style={styles.checklistItem}>Accessories</Text>
                <Text style={styles.checklistItem}>
                  {inspectionChecklist.accessories?.condition || "Present"}
                </Text>
                <Text style={styles.checklistCheck}>✓</Text>
              </View>
            </View>
          </View>

          {/* Signatures */}
          <View style={styles.signatureSection}>
            <View style={styles.signatureBox}>
              <Text style={styles.signatureLabel}>Lessee Signature</Text>
              {booking?.lesseeSignature ? (
                <Text style={styles.signatureLine}>Signed Electronically</Text>
              ) : (
                <View style={styles.signatureLine} />
              )}
              <Text style={styles.signatureDate}>
                Date: {booking?.termsAgreedAt ? formatDate(booking.termsAgreedAt) : formatDate(new Date())}
              </Text>
            </View>
            <View style={styles.signatureBox}>
              <Text style={styles.signatureLabel}>Lessor Signature</Text>
              {booking?.lessorSignature ? (
                <Text style={styles.signatureLine}>Signed Electronically</Text>
              ) : (
                <View style={styles.signatureLine} />
              )}
              <Text style={styles.signatureDate}>
                Date: {formatDate(new Date())}
              </Text>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              This agreement is governed by Swedish law.{"\n"}
              For questions or disputes, contact MinCykel at rentals@mincykel.se{"\n"}
              Generated by MinCykel Platform - {formatDate(new Date())}
            </Text>
          </View>
        </Page>
      </Document>
    );
  };

  return LeaseAgreementDocument;
};

const getLeaseAgreementPdf = async (booking: any) => {
  const { renderToStream } = await import("@react-pdf/renderer");

  const LeaseAgreementDocument = await getLeaseAgreement();

  const pdf = await renderToStream(<LeaseAgreementDocument bookingData={booking} />);

  return pdf;
};

export default getLeaseAgreementPdf;

