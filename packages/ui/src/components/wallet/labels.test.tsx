import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import * as kit from "../../index"
import { escapeHtml, expectLabelConsts, labelConsts } from "../../lib/label-consts.test-helper"
import * as area from "./index"

const noop = () => {}
const consts = labelConsts(area)
const matrix = [[true]]

describe("wallet label consts", () => {
  test("every one is exported from the area and the kit", () => {
    expect(Object.keys(consts).toSorted()).toEqual([
      "challengeRowLabels",
      "couponTileLabels",
      "giftCardViewLabels",
      "loyaltyCardFaceLabels",
      "loyaltyCardStackLabels",
      "offerDialogLabels",
      "offerRowLabels",
      "offerSheetLabels",
      "offerTileLabels",
      "orderDetailLabels",
      "passViewLabels",
      "promoCodesPaneLabels",
      "receiptSheetLabels",
      "receiptViewLabels",
      "shopCardCompactLabels",
      "subscriptionViewLabels",
      "ticketViewLabels",
    ])
    for (const [name, value] of Object.entries(consts)) expect((kit as Record<string, unknown>)[name]).toBe(value)
    expectLabelConsts(consts)
  })

  test.each([
    [
      "LoyaltyCardFace",
      <area.LoyaltyCardFace
        key="f"
        card={{ id: "c", name: "Card", kind: "Stamps", balance: "7", stamps: { have: 7, of: 10 } }}
        bars={[1, 2, 1]}
      />,
      [area.loyaltyCardFaceLabels.codeLabel, area.loyaltyCardFaceLabels.stampsLabel(7, 10)],
    ],
    [
      "LoyaltyCardStack",
      <area.LoyaltyCardStack key="l" cards={[]} onSelect={noop} />,
      [area.loyaltyCardStackLabels.emptyText],
    ],
    [
      "LoyaltyCardStack with cards",
      <area.LoyaltyCardStack
        key="l2"
        cards={[{ id: "c", name: "Card", kind: "Stamps", balance: "7", stamps: { have: 7, of: 10 } }]}
        onSelect={noop}
      />,
      [area.loyaltyCardStackLabels.label],
    ],
    [
      "OfferTile",
      <area.OfferTile key="o" offer={{ id: "o", title: "Offer", oldPrice: "€2", personal: true }} />,
      [area.offerTileLabels.personalLabel, area.offerTileLabels.oldPriceLabel],
    ],
    [
      "CouponTile",
      <area.CouponTile key="c" coupon={{ id: "o", title: "Offer", state: "off" }} onOpen={noop} onTurnOn={noop} />,
      [area.couponTileLabels.turnOnLabel, area.couponTileLabels.turnOnNameLabel("Offer")],
    ],
    [
      "CouponTile that is on",
      <area.CouponTile key="c2" coupon={{ id: "o", title: "Offer", state: "on" }} onOpen={noop} />,
      [area.couponTileLabels.onLabel],
    ],
    [
      "ChallengeRow",
      <area.ChallengeRow key="h" challenge={{ id: "o", title: "Offer", progress: 20 }} onOpen={noop} />,
      [area.challengeRowLabels.progressLabel("Offer")],
    ],
    [
      "ReceiptSheet",
      <area.ReceiptSheet key="r" title="Shop" lines={[]} total="€2" saved="€1" />,
      [area.receiptSheetLabels.totalLabel, area.receiptSheetLabels.savedLabel],
    ],
    [
      "ShopCardCompact",
      <area.ShopCardCompact key="s" name="Shop" bars={[1, 2, 1]} codeOpen onCodeOpenChange={noop} />,
      [area.shopCardCompactLabels.hideCodeLabel, area.shopCardCompactLabels.codeLabel],
    ],
    [
      "OfferRow",
      <area.OfferRow key="w" offer={{ id: "o", title: "Offer", oldPrice: "€2" }} />,
      [area.offerRowLabels.oldPriceLabel],
    ],
    [
      "TicketView",
      <area.TicketView
        key="t"
        appName="App"
        color="green"
        date="Today"
        headline="19:00"
        title="Dinner"
        time="19:00"
        modules={matrix}
      />,
      [area.ticketViewLabels.timeLabel, area.ticketViewLabels.codeLabel, area.ticketViewLabels.scanHint],
    ],
    [
      "ReceiptView",
      <area.ReceiptView
        key="r"
        store="Shop"
        date="Dec 3"
        number="R1"
        lines={[]}
        total="€1"
        bars={[1, 1]}
        returnWindow={{ daysLeft: 3, days: 14 }}
        warranty={{ value: "2 years", until: "2028" }}
      />,
      [
        area.receiptViewLabels.totalLabel,
        area.receiptViewLabels.barcodeLabel,
        area.receiptViewLabels.returnLabel,
        area.receiptViewLabels.returnLeftText(3),
        area.receiptViewLabels.returnOfText(14),
        area.receiptViewLabels.returnMeterLabel,
        area.receiptViewLabels.warrantyLabel,
      ],
    ],
    [
      "GiftCardView",
      <area.GiftCardView
        key="g"
        name="Gift"
        balance="€5"
        total="€10"
        left={5}
        of={10}
        validUntil="Dec 31"
        pinSlug="gift-pin"
      />,
      [
        area.giftCardViewLabels.leftOfText("€10"),
        area.giftCardViewLabels.balanceMeterLabel,
        area.giftCardViewLabels.validUntilLabel,
        area.giftCardViewLabels.pinLabel,
        area.giftCardViewLabels.pinKeptText,
      ],
    ],
    [
      "PassView",
      <area.PassView key="p" name="Pass" value="0:42" used={40} live />,
      [area.passViewLabels.usedLabel, area.passViewLabels.liveLabel],
    ],
    [
      "SubscriptionView",
      <area.SubscriptionView
        key="s"
        name="Sub"
        price="€5"
        period="month"
        nextCharge="Dec 6"
        daysLeft={2}
        yearTotal="€0"
        charges={[]}
        trial={{ endsOn: "Dec 6", priceAfter: "€5 a month" }}
        idle={{ days: 41, spent: "€8" }}
        onCancelTrial={noop}
        onKeepTrial={noop}
      />,
      [
        area.subscriptionViewLabels.priceLabel,
        area.subscriptionViewLabels.periodText("month"),
        area.subscriptionViewLabels.nextChargeLabel,
        area.subscriptionViewLabels.inDaysText(2),
        area.subscriptionViewLabels.yearLabel,
        area.subscriptionViewLabels.chargesTitle,
        area.subscriptionViewLabels.noChargesText,
        area.subscriptionViewLabels.trialTitle("Dec 6"),
        area.subscriptionViewLabels.trialText("€5 a month"),
        area.subscriptionViewLabels.cancelTrialLabel,
        area.subscriptionViewLabels.keepTrialLabel,
        area.subscriptionViewLabels.idleTitle(41),
        area.subscriptionViewLabels.idleText("€8"),
        area.subscriptionViewLabels.periodMeterLabel,
      ],
    ],
    [
      "OrderDetail",
      <area.OrderDetail
        key="d"
        title="Order"
        steps={[{ id: "a", label: "A" }]}
        current={0}
        eta="Sat"
        items={[{ id: "i", name: "Item", qty: "×1", price: "€1" }]}
        total="€1"
        locker={{ number: "14", modules: matrix, slug: "locker-slug", daysLeft: 2, days: 3 }}
        onRevealCode={noop}
      />,
      [
        area.orderDetailLabels.stepsLabel,
        area.orderDetailLabels.waitingLabel,
        area.orderDetailLabels.lockerTitle("14"),
        area.orderDetailLabels.lockerCodeLabel("14"),
        area.orderDetailLabels.lockerHint,
        area.orderDetailLabels.codeHiddenLabel,
        area.orderDetailLabels.revealLabel,
        area.orderDetailLabels.codeKeptText,
        area.orderDetailLabels.windowLabel,
        area.orderDetailLabels.daysLeftText(2),
        area.orderDetailLabels.itemsTitle,
        area.orderDetailLabels.itemHeader,
        area.orderDetailLabels.qtyHeader,
        area.orderDetailLabels.priceHeader,
      ],
    ],
    [
      "PromoCodesPane",
      <area.PromoCodesPane key="c" codes={[]} onSelect={noop} onCopy={noop} onAdd={noop} onCheckout={noop} />,
      [
        area.promoCodesPaneLabels.title,
        area.promoCodesPaneLabels.description,
        area.promoCodesPaneLabels.filterLabel,
        area.promoCodesPaneLabels.filterLabels.active,
        area.promoCodesPaneLabels.emptyTitle,
        area.promoCodesPaneLabels.addLabel,
        area.promoCodesPaneLabels.checkoutLabel,
        area.promoCodesPaneLabels.checkoutHint,
      ],
    ],
  ] as const)("%s renders its default labels", (_, element, texts) => {
    const html = renderToStaticMarkup(element)
    for (const text of texts) expect(html).toContain(escapeHtml(text))
  })
})
